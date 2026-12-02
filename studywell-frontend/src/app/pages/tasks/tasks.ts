import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Api } from '../../services/api';

interface TaskView {
  id: number;
  title: string;
  description: string;
  date: string;
  priority: string;
  completed: boolean;
}

@Component({
  selector: 'app-tasks',
  imports: [FormsModule],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks implements OnInit {

  tasks: TaskView[] = [];

  taskTitle = '';
  taskDescription = '';
  taskDate = '';
  taskPriority = 'Medium';

  editingId: number | null = null;

  constructor(private api: Api) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.api.get<any[]>('tasks').subscribe({
      next: list => {
        this.tasks = list
          .map(item => this.fromApi(item))
          .sort((a, b) => b.id - a.id);
      },
      error: () => alert('Could not load your tasks.')
    });
  }

  private fromApi(item: any): TaskView {
    const priority: string = item.priority ?? 'MEDIUM';

    return {
      id: item.id,
      title: item.title,
      description: item.description ?? '',
      date: item.deadline ?? '',
      priority: priority.charAt(0) + priority.slice(1).toLowerCase(),
      completed: item.status === 'COMPLETED'
    };
  }

  private toApi(
    task: { title: string; description: string; date: string; priority: string },
    completed: boolean
  ) {
    return {
      title: task.title,
      description: task.description,
      deadline: task.date || null,
      priority: task.priority.toUpperCase(),
      status: completed ? 'COMPLETED' : 'PENDING'
    };
  }

  addTask(): void {
    if (!this.taskTitle.trim()) {
      alert('Please enter a task title!');
      return;
    }

    const form = {
      title: this.taskTitle.trim(),
      description: this.taskDescription,
      date: this.taskDate,
      priority: this.taskPriority
    };

    if (this.editingId !== null) {
      const id = this.editingId;
      const existing = this.tasks.find(item => item.id === id);

      this.api
        .put<any>(`tasks/${id}`, this.toApi(form, existing?.completed ?? false))
        .subscribe({
          next: updated => {
            const index = this.tasks.findIndex(item => item.id === id);

            if (index !== -1) {
              this.tasks[index] = this.fromApi(updated);
            }

            this.resetForm();
          },
          error: () => alert('Could not update the task.')
        });

    } else {
      this.api.post<any>('tasks', this.toApi(form, false)).subscribe({
        next: created => {
          this.tasks.unshift(this.fromApi(created));
          this.resetForm();
        },
        error: () => alert('Could not save the task.')
      });
    }
  }

  editTask(task: TaskView): void {
    this.editingId = task.id;
    this.taskTitle = task.title;
    this.taskDescription = task.description;
    this.taskDate = task.date;
    this.taskPriority = task.priority;
  }

  deleteTask(id: number): void {
    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }

    this.api.delete(`tasks/${id}`).subscribe({
      next: () => {
        this.tasks = this.tasks.filter(item => item.id !== id);
      },
      error: () => alert('Could not delete the task.')
    });
  }

  toggleTask(id: number): void {
    const task = this.tasks.find(item => item.id === id);

    if (!task) {
      return;
    }

    const completed = !task.completed;

    this.api.put(`tasks/${id}`, this.toApi(task, completed)).subscribe({
      next: () => {
        task.completed = completed;
      },
      error: () => alert('Could not update the task.')
    });
  }

  resetForm(): void {
    this.taskTitle = '';
    this.taskDescription = '';
    this.taskDate = '';
    this.taskPriority = 'Medium';
    this.editingId = null;
  }

  get completedTasks(): number {
    return this.tasks.filter(task => task.completed).length;
  }

  get pendingTasks(): number {
    return this.tasks.filter(task => !task.completed).length;
  }
}

import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-tasks',
  imports: [FormsModule],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks {

  tasks: any[] = [];

  taskTitle = '';
  taskDescription = '';
  taskDate = '';
  taskPriority = 'Medium';

  editingId: number | null = null;

  constructor() {
    const savedTasks = localStorage.getItem('studywell-tasks');

    if (savedTasks) {
      this.tasks = JSON.parse(savedTasks);
    }
  }

  saveTasks(): void {
    localStorage.setItem(
      'studywell-tasks',
      JSON.stringify(this.tasks)
    );
  }

  addTask(): void {
    if (!this.taskTitle.trim()) {
      alert('Please enter a task title!');
      return;
    }

    if (this.editingId !== null) {
      const task = this.tasks.find(
        item => item.id === this.editingId
      );

      if (task) {
        task.title = this.taskTitle;
        task.description = this.taskDescription;
        task.date = this.taskDate;
        task.priority = this.taskPriority;
      }

      this.editingId = null;
    } else {
      this.tasks.unshift({
        id: Date.now(),
        title: this.taskTitle,
        description: this.taskDescription,
        date: this.taskDate,
        priority: this.taskPriority,
        completed: false
      });
    }

    this.saveTasks();
    this.resetForm();
  }

  editTask(task: any): void {
    this.editingId = task.id;
    this.taskTitle = task.title;
    this.taskDescription = task.description;
    this.taskDate = task.date;
    this.taskPriority = task.priority;
  }

  deleteTask(id: number): void {
    if (confirm('Are you sure you want to delete this task?')) {
      this.tasks = this.tasks.filter(
        item => item.id !== id
      );

      this.saveTasks();
    }
  }

  toggleTask(id: number): void {
    const task = this.tasks.find(
      item => item.id === id
    );

    if (task) {
      task.completed = !task.completed;
      this.saveTasks();
    }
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

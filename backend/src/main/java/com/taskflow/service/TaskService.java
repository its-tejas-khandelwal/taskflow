package com.taskflow.service;

import com.taskflow.dto.TaskRequest;
import com.taskflow.exception.ResourceNotFoundException;
import com.taskflow.model.*;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final ProjectService projectService;

    public List<Task> getTasksForProject(Long projectId, String email) {
        Project project = projectService.getProjectForUser(projectId, email);
        return taskRepository.findByProjectOrderByCreatedAtAsc(project);
    }

    public Task createTask(String email, TaskRequest request) {
        Project project = projectService.getProjectForUser(request.getProjectId(), email);

        Task task = new Task();
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setStatus(request.getStatus() != null ? request.getStatus() : TaskStatus.TODO);
        task.setPriority(request.getPriority() != null ? request.getPriority() : TaskPriority.MEDIUM);
        task.setDueDate(request.getDueDate());
        task.setProject(project);

        if (request.getAssigneeId() != null) {
            User assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Assignee not found"));
            task.setAssignee(assignee);
        }

        return taskRepository.save(task);
    }

    public Task updateTask(Long taskId, String email, TaskRequest request) {
        Task task = getTaskChecked(taskId, email);

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        if (request.getStatus() != null) task.setStatus(request.getStatus());
        if (request.getPriority() != null) task.setPriority(request.getPriority());
        task.setDueDate(request.getDueDate());

        if (request.getAssigneeId() != null) {
            User assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Assignee not found"));
            task.setAssignee(assignee);
        }

        return taskRepository.save(task);
    }

    public Task updateStatus(Long taskId, String email, TaskStatus status) {
        Task task = getTaskChecked(taskId, email);
        task.setStatus(status);
        return taskRepository.save(task);
    }

    public void deleteTask(Long taskId, String email) {
        Task task = getTaskChecked(taskId, email);
        taskRepository.delete(task);
    }

    private Task getTaskChecked(Long taskId, String email) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + taskId));
        // Validates the requester owns the parent project
        projectService.getProjectForUser(task.getProject().getId(), email);
        return task;
    }
}

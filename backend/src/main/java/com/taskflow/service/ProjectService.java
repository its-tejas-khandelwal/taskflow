package com.taskflow.service;

import com.taskflow.dto.ProjectRequest;
import com.taskflow.exception.ResourceNotFoundException;
import com.taskflow.model.Project;
import com.taskflow.model.User;
import com.taskflow.repository.ProjectRepository;
import com.taskflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    public List<Project> getMyProjects(String email) {
        User owner = getUser(email);
        return projectRepository.findByOwnerOrderByCreatedAtDesc(owner);
    }

    public Project createProject(String email, ProjectRequest request) {
        User owner = getUser(email);
        Project project = new Project();
        project.setName(request.getName());
        project.setDescription(request.getDescription());
        if (request.getColorTag() != null && !request.getColorTag().isBlank()) {
            project.setColorTag(request.getColorTag());
        }
        project.setOwner(owner);
        return projectRepository.save(project);
    }

    public Project getProjectForUser(Long projectId, String email) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        assertOwner(project, email);
        return project;
    }

    public Project updateProject(Long projectId, String email, ProjectRequest request) {
        Project project = getProjectForUser(projectId, email);
        project.setName(request.getName());
        project.setDescription(request.getDescription());
        if (request.getColorTag() != null && !request.getColorTag().isBlank()) {
            project.setColorTag(request.getColorTag());
        }
        return projectRepository.save(project);
    }

    public void deleteProject(Long projectId, String email) {
        Project project = getProjectForUser(projectId, email);
        projectRepository.delete(project);
    }

    private void assertOwner(Project project, String email) {
        if (!project.getOwner().getEmail().equalsIgnoreCase(email)) {
            throw new AccessDeniedException("You do not have access to this project");
        }
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }
}

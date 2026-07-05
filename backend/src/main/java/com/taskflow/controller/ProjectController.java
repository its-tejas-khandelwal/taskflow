package com.taskflow.controller;

import com.taskflow.dto.ProjectRequest;
import com.taskflow.model.Project;
import com.taskflow.service.ProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    public List<Project> getMyProjects(Authentication auth) {
        return projectService.getMyProjects(auth.getName());
    }

    @GetMapping("/{id}")
    public Project getProject(@PathVariable Long id, Authentication auth) {
        return projectService.getProjectForUser(id, auth.getName());
    }

    @PostMapping
    public ResponseEntity<Project> createProject(@Valid @RequestBody ProjectRequest request, Authentication auth) {
        return ResponseEntity.ok(projectService.createProject(auth.getName(), request));
    }

    @PutMapping("/{id}")
    public Project updateProject(@PathVariable Long id, @Valid @RequestBody ProjectRequest request, Authentication auth) {
        return projectService.updateProject(id, auth.getName(), request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProject(@PathVariable Long id, Authentication auth) {
        projectService.deleteProject(id, auth.getName());
        return ResponseEntity.noContent().build();
    }
}

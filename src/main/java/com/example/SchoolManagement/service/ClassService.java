package com.example.SchoolManagement.service;

import com.example.SchoolManagement.dto.ClassDto;
import com.example.SchoolManagement.dto.ClassRequest;
import com.example.SchoolManagement.repository.ClassDao;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ClassService {

    private final ClassDao classDao;

    public ClassService(ClassDao classDao) {
        this.classDao = classDao;
    }

    public List<ClassDto> getAll() {
        return classDao.findAll();
    }

    public ClassDto getById(Long id) {
        return classDao.findById(id)
            .orElseThrow(() -> new RuntimeException("Class not found: " + id));
    }

    public ClassDto create(ClassRequest req) {
        return classDao.create(req);
    }

    public ClassDto update(Long id, ClassRequest req) {
        return classDao.update(id, req);
    }

    public void delete(Long id) {
        classDao.delete(id);
    }

    public ClassDto addStudent(Long classId, Long studentId) {
        classDao.addStudent(classId, studentId);
        return classDao.findById(classId).orElseThrow();
    }

    public ClassDto removeStudent(Long classId, Long studentId) {
        classDao.removeStudent(classId, studentId);
        return classDao.findById(classId).orElseThrow();
    }
}

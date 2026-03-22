package com.example.SchoolManagement.service;

import com.example.SchoolManagement.dto.TeacherDto;
import com.example.SchoolManagement.dto.TeacherRequest;
import com.example.SchoolManagement.repository.TeacherDao;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TeacherService {

    private final TeacherDao teacherDao;

    public TeacherService(TeacherDao teacherDao) {
        this.teacherDao = teacherDao;
    }

    public List<TeacherDto> getAll() {
        return teacherDao.findAll();
    }

    public TeacherDto getById(Long id) {
        return teacherDao.findById(id)
            .orElseThrow(() -> new RuntimeException("Teacher not found: " + id));
    }

    public TeacherDto create(TeacherRequest req) {
        return teacherDao.create(req);
    }

    public TeacherDto update(Long id, TeacherRequest req) {
        return teacherDao.update(id, req);
    }

    public void delete(Long id) {
        teacherDao.delete(id);
    }
}

package com.example.SchoolManagement.dto;

import java.util.List;

public class StandardAssessmentsDto {
    private Long standardId;
    private String standardName;
    private List<AssessmentItemDto> items;

    public Long getStandardId() { return standardId; }
    public void setStandardId(Long standardId) { this.standardId = standardId; }

    public String getStandardName() { return standardName; }
    public void setStandardName(String standardName) { this.standardName = standardName; }

    public List<AssessmentItemDto> getItems() { return items; }
    public void setItems(List<AssessmentItemDto> items) { this.items = items; }
}

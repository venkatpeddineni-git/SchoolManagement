package com.example.SchoolManagement.dto;

import java.util.List;

public class ScoresOverviewDto {
    private Double currentGrade;
    private List<StandardGrade> standardGrades;
    private List<ScoreCount> classDistribution;

    public Double getCurrentGrade() { return currentGrade; }
    public void setCurrentGrade(Double currentGrade) { this.currentGrade = currentGrade; }

    public List<StandardGrade> getStandardGrades() { return standardGrades; }
    public void setStandardGrades(List<StandardGrade> standardGrades) { this.standardGrades = standardGrades; }

    public List<ScoreCount> getClassDistribution() { return classDistribution; }
    public void setClassDistribution(List<ScoreCount> classDistribution) { this.classDistribution = classDistribution; }

    public static class StandardGrade {
        private Long standardId;
        private String standardName;
        private Double grade;

        public StandardGrade(Long standardId, String standardName, Double grade) {
            this.standardId = standardId;
            this.standardName = standardName;
            this.grade = grade;
        }

        public Long getStandardId() { return standardId; }
        public String getStandardName() { return standardName; }
        public Double getGrade() { return grade; }
    }

    public static class ScoreCount {
        private int score;
        private int count;

        public ScoreCount(int score, int count) {
            this.score = score;
            this.count = count;
        }

        public int getScore() { return score; }
        public int getCount() { return count; }
    }
}

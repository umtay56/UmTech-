package com.umtech.entity;

import jakarta.persistence.*;

/** A Samsung model, used by the "Find Your Device" feature. */
@Entity
@Table(name = "devices")
public class Device {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "model_name", nullable = false, unique = true, length = 120)
    private String modelName;

    @Column(name = "model_code", length = 30)
    private String modelCode;

    @Column(nullable = false, length = 40)
    private String series;

    public Long getId() { return id; }
    public String getModelName() { return modelName; }
    public void setModelName(String modelName) { this.modelName = modelName; }
    public String getModelCode() { return modelCode; }
    public void setModelCode(String modelCode) { this.modelCode = modelCode; }
    public String getSeries() { return series; }
    public void setSeries(String series) { this.series = series; }
}

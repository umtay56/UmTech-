package com.umtech.repository;

import com.umtech.entity.Device;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface DeviceRepository extends JpaRepository<Device, Long> {

    List<Device> findAllByOrderBySeriesAscModelNameAsc();

    List<Device> findBySeriesOrderByModelNameAsc(String series);

    List<Device> findByModelNameContainingIgnoreCaseOrModelCodeContainingIgnoreCaseOrderByModelNameAsc(
            String modelName, String modelCode);

    @Query("select distinct d.series from Device d order by d.series")
    List<String> findAllSeries();
}

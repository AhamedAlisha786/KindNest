package com.example.commerce.orphanage;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.zaxxer.hikari.HikariDataSource;

@Repository
public class orphanageRepository {

    public record Orphanage(String name, String address, String city) {}

    private final JdbcTemplate jdbc;

    public orphanageRepository(@Value("${kindnest.mysql.url}") String url,
                               @Value("${kindnest.mysql.username}") String username,
                               @Value("${kindnest.mysql.password}") String password) {
        HikariDataSource ds = new HikariDataSource();
        ds.setJdbcUrl(url);
        ds.setUsername(username);
        ds.setPassword(password);
        ds.setMaximumPoolSize(3);
        this.jdbc = new JdbcTemplate(ds);
    }

    // CHANGE table, column and status names to match your MySQL schema
    public long countApproved() {
        Long n = jdbc.queryForObject(
                "SELECT COUNT(*) FROM orphanage_registrations", Long.class);
        return n == null ? 0 : n;
    }

    public List<Orphanage> findAllApproved() {
        return jdbc.query(
                "SELECT name, address, city FROM orphanage_registrations"
                + " ORDER BY name",
                (rs, i) -> new  Orphanage(rs.getString("name"), rs.getString("address"),
                        rs.getString("city")));
    }
}
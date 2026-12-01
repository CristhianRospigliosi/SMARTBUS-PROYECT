
package net.smartbus.smt.config;

import javax.sql.DataSource;

import com.zaxxer.hikari.HikariDataSource;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.jdbc.autoconfigure.DataSourceProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
public class GeoDataSourceConfig {

    @Bean(name = "geoDataSourceProperties", defaultCandidate = false)
    @ConfigurationProperties("geo.datasource")
    public DataSourceProperties geoDataSourceProperties() {
        return new DataSourceProperties();
    }

    @Bean(name = "geoDataSource", defaultCandidate = false)
    public HikariDataSource geoDataSource(
            @Qualifier("geoDataSourceProperties")
            DataSourceProperties properties) {

        return properties.initializeDataSourceBuilder()
                .type(HikariDataSource.class)
                .build();
    }

    @Bean(name = "geoJdbcTemplate", defaultCandidate = false)
    public JdbcTemplate geoJdbcTemplate(
            @Qualifier("geoDataSource") DataSource dataSource) {

        return new JdbcTemplate(dataSource);
    }
}


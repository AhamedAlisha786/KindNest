package com.example.commerce.config;
import java.nio.file.Paths;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.web.config.EnableSpringDataWebSupport;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@EnableSpringDataWebSupport(pageSerializationMode = EnableSpringDataWebSupport.PageSerializationMode.VIA_DTO)
public class WebMvcConfig implements WebMvcConfigurer {
 
    private final String uploadDirectory;
 
    public WebMvcConfig(
            @Value("${kindnest.storage.upload-directory:uploads}") String uploadDirectory
    ) {
        this.uploadDirectory = uploadDirectory;
    }
 
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String location = Paths.get(uploadDirectory)
                .toAbsolutePath()
                .normalize()
                .toUri()
                .toString(); // file:/.../uploads/
 
        registry.addResourceHandler("/files/**", "/uploads/**")
                .addResourceLocations(location);
    }
}
 
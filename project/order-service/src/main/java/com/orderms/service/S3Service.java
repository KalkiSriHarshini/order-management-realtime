package com.orderms.service;

import org.springframework.web.multipart.MultipartFile;

public interface S3Service {
    String uploadFile(MultipartFile file, String keyName);
    String generatePresignedUrl(String keyName);
}
package com.khalid.pharmacy.ping;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * فحص بسيط إن السيرفر شغال، من غير تسجيل دخول.
 * تطبيق الموبايل بيستخدمه في زرار "جرّب الاتصال" قبل ما يحفظ عنوان السيرفر.
 */
@RestController
@RequestMapping("/api/ping")
public class PingController {

    @GetMapping
    public Map<String, Object> ping() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("ok", true);
        body.put("app", "pharmacy");
        body.put("time", LocalDateTime.now().toString());
        return body;
    }
}

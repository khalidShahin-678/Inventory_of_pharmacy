package com.khalid.pharmacy.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, JwtAuthenticationFilter jwtFilter)
            throws Exception {
        return http
                // مفيش كوكيز ولا جلسة، فمفيش CSRF نحتاج نحمي منه
                .csrf(AbstractHttpConfigurer::disable)
                // تطبيق الموبايل بيشتغل من أصل مختلف (http://localhost جوه الويب فيو)،
                // فمحتاج CORS، والتوكن في الهيدر مش في كوكي، فمفيش credentials.
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // الدخول بس هو اللي مفتوح من غير توكن
                        .requestMatchers("/api/auth/login").permitAll()
                        // فحص إن السيرفر شغال (بيستخدمه تطبيق الموبايل)
                        .requestMatchers("/api/ping").permitAll()
                        // صفحة الأخطاء الداخلية: من غير كده أي خطأ بيرجع 401
                        .requestMatchers("/error").permitAll()
                        // أي حاجة تانية لازم تكون داخل
                        .anyRequest().authenticated())
                // من غير السطر ده الطلب من غير توكن بيرجع 403 مش 401
                .exceptionHandling(e -> e.authenticationEntryPoint(
                        (request, response, ex) -> response.sendError(401)))
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        // الشبكة المحلية بتتغير عناوينها، فبنسمح بأي أصل من غير credentials
        config.setAllowedOriginPatterns(List.of("*"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        return source;
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}

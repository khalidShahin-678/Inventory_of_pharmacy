package com.khalid.pharmacy.security;

import com.khalid.pharmacy.user.Role;
import com.khalid.pharmacy.user.User;
import com.khalid.pharmacy.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * مشكلة الدجاجة والبيضة: أول ما المصادقة تتشغّل، إنشاء المستخدمين بيبقى للأدمن بس،
 * فمفيش طريقة تعمل أول أدمن من الـ API.
 *
 * الحل هنا: لو جدول المستخدمين فاضي خالص، بنعمل أدمن واحد من الإعدادات.
 * بعد كده بيمتنع تلقائيًا، فمش باب خلفي دائم.
 *
 * غيّر ADMIN_PASSWORD قبل أي استخدام حقيقي.
 */
@Component
public class AdminBootstrap implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final String adminName;
    private final String adminPassword;

    public AdminBootstrap(UserRepository users,
                          PasswordEncoder passwordEncoder,
                          @Value("${app.bootstrap.admin-username:admin}") String adminName,
                          @Value("${app.bootstrap.admin-password:admin12345}") String adminPassword) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.adminName = adminName;
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(String... args) {
        if (users.count() > 0) {
            return;
        }
        users.save(new User(adminName, passwordEncoder.encode(adminPassword), Role.ADMIN));
        log.warn("أنشأت مستخدم أدمن أول مرة باسم '{}'. غيّر الباسورد قبل أي استخدام حقيقي.", adminName);
    }
}

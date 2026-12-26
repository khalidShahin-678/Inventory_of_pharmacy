package com.khalid.pharmacy.auth;

import com.khalid.pharmacy.security.JwtService;
import com.khalid.pharmacy.user.User;
import com.khalid.pharmacy.user.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwt;

    public AuthController(UserRepository users, PasswordEncoder passwordEncoder, JwtService jwt) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwt = jwt;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        User user = users.findByName(request.getName())
                // نفس الرد سواء الاسم غلط أو الباسورد غلط، عشان محدش يعرف مين مسجل
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "البيانات غلط"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "البيانات غلط");
        }

        return new LoginResponse(
                user.getId(), jwt.issue(user), user.getName(), user.getRole(), jwt.ttlSeconds());
    }
}

package com.khalid.pharmacy.user;

import com.khalid.pharmacy.common.ConflictException;
import com.khalid.pharmacy.common.NotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository users, PasswordEncoder passwordEncoder) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<UserResponse> findAll() {
        return users.findAll().stream().map(UserResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public UserResponse findOne(Integer id) {
        return users.findById(id)
                .map(UserResponse::from)
                .orElseThrow(() -> new NotFoundException("المستخدم رقم " + id + " مش موجود"));
    }

    @Transactional
    public UserResponse create(UserRequest request) {
        String name = request.getName().trim();
        if (users.existsByName(name)) {
            throw new ConflictException("فيه مستخدم اسمه " + name + " بالفعل");
        }

        // الباسورد بيتشفر هنا، ومفيش أي مسار بيخزن النص الخام
        String hash = passwordEncoder.encode(request.getPassword());
        return UserResponse.from(users.save(new User(name, hash, request.getRole())));
    }

    @Transactional
    public UserResponse rename(Integer id, UserRequest request) {
        User user = users.findById(id)
                .orElseThrow(() -> new NotFoundException("المستخدم رقم " + id + " مش موجود"));

        String name = request.getName().trim();
        if (!name.equals(user.getName()) && users.existsByName(name)) {
            throw new ConflictException("فيه مستخدم اسمه " + name + " بالفعل");
        }
        user.setName(name);
        return UserResponse.from(user);
    }
}

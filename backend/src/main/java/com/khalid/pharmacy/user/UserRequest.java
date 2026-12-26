package com.khalid.pharmacy.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class UserRequest {

    @NotBlank(message = "اسم المستخدم مطلوب")
    @Size(max = 120, message = "اسم المستخدم لازم يكون 120 حرف أو أقل")
    private String name;

    /** الباسورد الخام. بيتشفر في الـ service، وعمره ما بيتخزن أو بيرجع زي ما هو. */
    @NotBlank(message = "الباسورد مطلوب")
    @Size(min = 8, max = 72, message = "الباسورد لازم يكون بين 8 و 72 حرف")
    private String password;

    /** اختياري. لو مش مبعوت، المستخدم بيتعمل بـ NORMAL_USER. */
    private Role role;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }
}

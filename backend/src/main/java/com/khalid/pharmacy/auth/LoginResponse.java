package com.khalid.pharmacy.auth;

import com.khalid.pharmacy.user.Role;

public record LoginResponse(Integer id, String token, String name, Role role, long expiresInSeconds) {
}

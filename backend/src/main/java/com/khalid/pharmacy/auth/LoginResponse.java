package com.khalid.pharmacy.auth;

import com.khalid.pharmacy.user.Role;

public record LoginResponse(String token, String name, Role role, long expiresInSeconds) {
}

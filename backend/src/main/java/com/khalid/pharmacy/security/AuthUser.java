package com.khalid.pharmacy.security;

import com.khalid.pharmacy.user.Role;

/** اللي بيتحط كـ principal بعد ما التوكن يتأكد. ده اللي الكنترولر بيستقبله. */
public record AuthUser(Integer id, String name, Role role) {
}

package com.khalid.pharmacy.user;

import java.time.Instant;

/**
 * الرد على العميل. مفيش pass_hash هنا، وده عن قصد: الهاش عمره ما بيطلع من السيرفر.
 */
public record UserResponse(Integer id, String name, Role role, Instant joinedAt) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getRole(), user.getJoinedAt());
    }
}

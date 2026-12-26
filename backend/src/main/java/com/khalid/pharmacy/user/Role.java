package com.khalid.pharmacy.user;

/**
 * صلاحية المستخدم. القيم دي هي الوحيدة المسموح بيها، ومحفوظة في الداتابيز كنص
 * (EnumType.STRING) عشان تفضل مقروءة لو حد بص على الجدول مباشرة.
 */
public enum Role {
    ADMIN,
    PHARMACIST,
    NORMAL_USER
}

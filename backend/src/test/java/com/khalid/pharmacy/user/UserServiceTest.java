package com.khalid.pharmacy.user;

import com.khalid.pharmacy.common.ConflictException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository users;

    private UserService service;

    @org.junit.jupiter.api.BeforeEach
    void setUp() {
        // بنستخدم BCrypt حقيقي، لأن التست بيتأكد إن الباسورد بيتشفر فعلاً
        service = new UserService(users, new BCryptPasswordEncoder());
    }

    @Test
    void createStoresAHashNotTheRawPassword() {
        when(users.existsByName("khalid")).thenReturn(false);
        when(users.save(any(User.class))).thenAnswer(call -> call.getArgument(0));

        UserRequest request = new UserRequest();
        request.setName("  khalid  ");
        request.setPassword("super-secret-1");

        service.create(request);

        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(users).save(saved.capture());

        String stored = saved.getValue().getPassHash();
        assertNotEquals("super-secret-1", stored);
        assertTrue(stored.startsWith("$2"), "المفروض يبقى BCrypt hash");
        assertTrue(new BCryptPasswordEncoder().matches("super-secret-1", stored));
        assertEquals("khalid", saved.getValue().getName(), "الاسم المفروض يتنضف من المسافات");
    }

    @Test
    void createRefusesADuplicateName() {
        when(users.existsByName("khalid")).thenReturn(true);

        UserRequest request = new UserRequest();
        request.setName("khalid");
        request.setPassword("super-secret-1");

        assertThrows(ConflictException.class, () -> service.create(request));
        verify(users, never()).save(any(User.class));
    }

    @Test
    void theResponseNeverCarriesTheHash() {
        User user = new User("khalid", "$2a$10$abcdefghijklmnopqrstuv");
        UserResponse response = UserResponse.from(user);

        assertEquals("khalid", response.name());
        assertEquals(4, UserResponse.class.getRecordComponents().length);
    }

    @Test
    void theRoleDefaultsToNormalUserAndCanBeSet() {
        User plain = new User("khalid", "$2a$10$abcdefghijklmnopqrstuv");
        assertEquals(Role.NORMAL_USER, plain.getRole(), "من غير role المفروض يبقى NORMAL_USER");

        when(users.existsByName("admin")).thenReturn(false);
        when(users.save(any(User.class))).thenAnswer(call -> call.getArgument(0));

        UserRequest request = new UserRequest();
        request.setName("admin");
        request.setPassword("super-secret-1");
        request.setRole(Role.ADMIN);

        assertEquals(Role.ADMIN, service.create(request).role());
    }
}

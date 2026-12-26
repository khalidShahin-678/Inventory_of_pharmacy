package com.khalid.pharmacy.common;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class ApiExceptionHandler {

    /** أخطاء الـ validation على الـ request body: 400 مع اسم كل حقل ورسالته. */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> onValidation(MethodArgumentNotValidException ex) {
        Map<String, String> fields = new LinkedHashMap<>();
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            fields.putIfAbsent(error.getField(), error.getDefaultMessage());
        }
        return ResponseEntity.badRequest().body(Map.of("errors", fields));
    }

    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<Map<String, Object>> onNotFound(NotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", ex.getMessage()));
    }

    /** تكرار في قيمة المفروض تكون فريدة، زي اسم مستخدم أو اسم تصنيف. */
    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<Map<String, Object>> onConflict(ConflictException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", ex.getMessage()));
    }

    /**
     * سطر أو أكتر في الفاتورة فيه مشكلة. الرد فيه موقع كل سطر بايظ واسم الصنف،
     * عشان الفرونت يعرف يعلّم أنهي سطر بالظبط.
     */
    @ExceptionHandler(MovementRejectedException.class)
    public ResponseEntity<Map<String, Object>> onMovementRejected(MovementRejectedException ex) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("error", ex.getMessage());
        body.put("records", ex.getProblems());
        return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY).body(body);
    }

    /**
     * @PreAuthorize رفض العملية. من غير الهاندلر ده، الاستثناء بيطلع برا الـ MVC
     * ويعمل error dispatch، والطلب بيرجع 401 بدل 403 من غير أي رسالة.
     */
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, Object>> onAccessDenied(AccessDeniedException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("error", "مش مسموح لك تعمل العملية دي"));
    }

    /**
     * شبكة أمان: لو حصل تكرار على مستوى الداتابيز من غير ما الـ service تلاحظه،
     * بيرجع 409 بدل 500.
     */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> onDataIntegrity(DataIntegrityViolationException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("error", "القيمة دي موجودة بالفعل أو مش مسموح بيها"));
    }
}

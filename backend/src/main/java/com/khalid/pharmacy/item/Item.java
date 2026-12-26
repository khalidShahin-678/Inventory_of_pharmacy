package com.khalid.pharmacy.item;

import com.khalid.pharmacy.category.Category;
import com.khalid.pharmacy.user.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "items")
public class Item {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    /** الباركود اختياري، ولو موجود لازم يكون فريد. */
    @Column(length = 64, unique = true)
    private String barcode;

    @Column(name = "arabic_name", nullable = false, length = 180)
    private String arabicName;

    @Column(name = "english_name", nullable = false, length = 180)
    private String englishName;

    /**
     * الكمية الحالية. محسوبة من records، وبتتحدث في نفس الـ transaction مع الحركة.
     */
    @Column(nullable = false)
    private Integer quantity = 0;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    /**
     * المستخدم اللي أضاف الصنف. مش بيتغير بعد الإنشاء.
     * بيبقى null للأصناف القديمة اللي صاحبها مش معروف، مش لمستخدم مخترع.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected Item() {
    }

    public Item(String arabicName, Category category, User createdBy) {
        this.arabicName = arabicName;
        this.category = category;
        this.createdBy = createdBy;
    }

    public Integer getId() {
        return id;
    }

    public String getBarcode() {
        return barcode;
    }

    public void setBarcode(String barcode) {
        this.barcode = barcode;
    }

    public String getArabicName() {
        return arabicName;
    }

    public void setArabicName(String arabicName) {
        this.arabicName = arabicName;
    }

    public String getEnglishName() {
        return englishName;
    }

    public void setEnglishName(String englishName) {
        this.englishName = englishName;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public Category getCategory() {
        return category;
    }

    public void setCategory(Category category) {
        this.category = category;
    }

    public User getCreatedBy() {
        return createdBy;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}

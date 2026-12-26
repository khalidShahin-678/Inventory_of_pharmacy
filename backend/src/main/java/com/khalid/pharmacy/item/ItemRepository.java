package com.khalid.pharmacy.item;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ItemRepository extends JpaRepository<Item, Integer> {

    List<Item> findByCategoryId(Integer categoryId);

    Optional<Item> findByBarcode(String barcode);

    boolean existsByBarcode(String barcode);

    boolean existsByArabicNameAndCategoryId(String arabicName, Integer categoryId);

    /** نفس الفحصين، بس مع استثناء الصنف اللي بنعدله. */
    boolean existsByBarcodeAndIdNot(String barcode, Integer id);

    boolean existsByArabicNameAndCategoryIdAndIdNot(String arabicName, Integer categoryId, Integer id);

    /**
     * بيقرا الصنف وبيقفل السطر لحد آخر الـ transaction (SELECT ... FOR UPDATE).
     * ده اللي بيمنع فاتورتين من إنهم يقروا نفس الرصيد في نفس اللحظة ويخصموا مرتين.
     */
    /** مجموع كل الكميات في المخزن. */
    @Query("select coalesce(sum(i.quantity), 0) from Item i")
    long sumQuantity();

    long countByQuantityLessThanEqual(int quantity);

    long countByQuantityGreaterThanAndQuantityLessThanEqual(int low, int high);

    /** الأصناف اللي كميتها قليلة، الأقل الأول. */
    @Query("select i from Item i join fetch i.category where i.quantity <= :threshold order by i.quantity asc")
    List<Item> findLowStock(@Param("threshold") int threshold, Pageable pageable);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select i from Item i where i.id = :id")
    Optional<Item> findByIdForUpdate(@Param("id") Integer id);
}

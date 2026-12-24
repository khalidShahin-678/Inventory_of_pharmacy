package com.khalid.pharmacy.item;

import org.springframework.data.jpa.repository.JpaRepository;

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
}

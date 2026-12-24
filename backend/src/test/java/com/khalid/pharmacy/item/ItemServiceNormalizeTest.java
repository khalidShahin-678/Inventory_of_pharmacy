package com.khalid.pharmacy.item;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class ItemServiceNormalizeTest {

    @Test
    void namesCollapseEveryRunOfWhitespaceToOneSpace() {
        assertEquals("بنادول 500 مجم", ItemService.normalizeName("  بنادول     500     مجم  "));
        assertEquals("Panadol Extra", ItemService.normalizeName("Panadol\tExtra"));
        assertEquals("a b", ItemService.normalizeName("a\nb"));
    }

    @Test
    void namesThatAreOnlyWhitespaceBecomeNull() {
        assertNull(ItemService.normalizeName("   "));
        assertNull(ItemService.normalizeName("\t\n"));
        assertNull(ItemService.normalizeName(null));
    }

    @Test
    void barcodesLoseEverySpace() {
        assertEquals("62210412", ItemService.normalizeBarcode("  6221 0412  "));
        assertEquals("62210412", ItemService.normalizeBarcode("6 2 2 1 0 4 1 2"));
        assertEquals("ABC123", ItemService.normalizeBarcode("ABC 123"));
    }

    @Test
    void barcodesThatAreOnlySpacesBecomeNull() {
        assertNull(ItemService.normalizeBarcode("   "));
        assertNull(ItemService.normalizeBarcode(null));
    }
}

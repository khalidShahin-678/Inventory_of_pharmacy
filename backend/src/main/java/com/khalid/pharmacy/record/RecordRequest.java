package com.khalid.pharmacy.record;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class RecordRequest {

    @NotNull(message = "الصنف مطلوب في كل سطر")
    private Integer itemId;

    /** الكمية دايمًا موجبة. اتجاه الحركة بييجي من العملية نفسها (سحب أو إضافة)، مش من الإشارة. */
    @NotNull(message = "الكمية مطلوبة في كل سطر")
    @Positive(message = "الكمية لازم تكون أكبر من صفر")
    private Integer quantity;

    public Integer getItemId() {
        return itemId;
    }

    public void setItemId(Integer itemId) {
        this.itemId = itemId;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }
}

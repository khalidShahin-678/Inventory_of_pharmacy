package com.khalid.pharmacy.invoice;

import com.khalid.pharmacy.security.AuthUser;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/invoices")
public class InvoiceController {

    private final InvoiceService invoiceService;

    public InvoiceController(InvoiceService invoiceService) {
        this.invoiceService = invoiceService;
    }

    /** سحب: كل الكميات بتتخصم، وممنوع أي صنف ينزل تحت الصفر. */
    @PostMapping("/withdraw")
    public ResponseEntity<InvoiceResponse> withdraw(@Valid @RequestBody InvoiceRequest request,
                                                    @AuthenticationPrincipal AuthUser me) {
        InvoiceResponse created = invoiceService.withdraw(request, me);
        return ResponseEntity.created(URI.create("/api/invoices/" + created.id())).body(created);
    }

    /** إضافة: كل الكميات بتتزاد. */
    @PostMapping("/add")
    public ResponseEntity<InvoiceResponse> add(@Valid @RequestBody InvoiceRequest request,
                                               @AuthenticationPrincipal AuthUser me) {
        InvoiceResponse created = invoiceService.add(request, me);
        return ResponseEntity.status(HttpStatus.CREATED)
                .location(URI.create("/api/invoices/" + created.id()))
                .body(created);
    }

    /** أحدث الفواتير. */
    @GetMapping
    public List<InvoiceSummary> list() {
        return invoiceService.list();
    }

    @GetMapping("/{id}")
    public InvoiceResponse findOne(@PathVariable Integer id) {
        return invoiceService.findOne(id);
    }
}

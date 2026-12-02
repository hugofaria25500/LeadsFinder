package com.leadsfinder.config;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;

/**
 * SQLite has no real date type and its JDBC driver cannot read the timestamp format Hibernate
 * writes by default. So every Instant is stored as ISO-8601 text with a FIXED number of decimals
 * (e.g. 2026-12-02T05:20:06.500000Z), which keeps text sorting identical to time sorting.
 * autoApply = true makes this work for all entities without annotating each field.
 */
@Converter(autoApply = true)
public class InstantConverter implements AttributeConverter<Instant, String> {

    private static final DateTimeFormatter FORMAT =
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSSSSS'Z'").withZone(ZoneOffset.UTC);

    @Override
    public String convertToDatabaseColumn(Instant value) {
        return value == null ? null : FORMAT.format(value);
    }

    @Override
    public Instant convertToEntityAttribute(String text) {
        return text == null ? null : Instant.parse(text); // also reads older values without decimals
    }
}

package com.leadsfinder.config;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import java.time.Instant;

/**
 * SQLite has no real date type and its JDBC driver cannot read the timestamp format Hibernate
 * writes by default. So every Instant is stored as ISO-8601 text (e.g. 2026-12-02T05:20:06Z).
 * autoApply = true makes this work for all entities without annotating each field.
 */
@Converter(autoApply = true)
public class InstantConverter implements AttributeConverter<Instant, String> {

    @Override
    public String convertToDatabaseColumn(Instant value) {
        return value == null ? null : value.toString();
    }

    @Override
    public Instant convertToEntityAttribute(String text) {
        return text == null ? null : Instant.parse(text);
    }
}

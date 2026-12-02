package com.leadsfinder.backup;

import java.util.List;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/** Builds CSV text that is safe to open in Excel/LibreOffice. */
public final class CsvWriter {

    // Phone numbers and plain numbers ("+351 220 000 000", "-5") must stay untouched.
    private static final Pattern NUMBER_OR_PHONE = Pattern.compile("^[+-]?[0-9][0-9 ()./-]*$");

    private CsvWriter() { }

    /** One CSV line from several cells. */
    public static String row(List<?> cells) {
        return cells.stream().map(CsvWriter::cell).collect(Collectors.joining(",")) + "\r\n";
    }

    /**
     * One cell. SECURITY (CSV injection): a cell starting with = @ + - (or tab/CR) would be run as a
     * FORMULA by spreadsheet programs, and the text may come from pasted/third-party data. A leading
     * apostrophe makes the spreadsheet treat it as plain text. Numbers and phone numbers are left alone.
     * Then quotes are doubled and the cell is wrapped in quotes when it has a comma, quote or line break.
     */
    static String cell(Object value) {
        if (value == null) return "";
        String text = value.toString();
        if (isFormulaRisk(text)) {
            text = "'" + text;
        }
        if (text.contains(",") || text.contains("\"") || text.contains("\n") || text.contains("\r")) {
            text = "\"" + text.replace("\"", "\"\"") + "\"";
        }
        return text;
    }

    private static boolean isFormulaRisk(String text) {
        if (text.isEmpty()) return false;
        char first = text.charAt(0);
        if (first == '=' || first == '@' || first == '\t' || first == '\r') return true;
        return (first == '+' || first == '-') && !NUMBER_OR_PHONE.matcher(text).matches();
    }
}

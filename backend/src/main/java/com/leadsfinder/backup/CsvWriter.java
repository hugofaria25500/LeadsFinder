package com.leadsfinder.backup;

import java.util.List;
import java.util.stream.Collectors;

/** Builds CSV text that is safe to open in Excel/LibreOffice. */
public final class CsvWriter {

    private CsvWriter() { }

    /** One CSV line from several cells. */
    public static String row(List<?> cells) {
        return cells.stream().map(CsvWriter::cell).collect(Collectors.joining(",")) + "\r\n";
    }

    /**
     * One cell. SECURITY (CSV injection): a cell starting with = + - @ (or tab/CR) would be run as a
     * FORMULA by spreadsheet programs, and lead names/notes come from third-party data. A leading
     * apostrophe makes the spreadsheet treat it as plain text. Then quotes are doubled and the cell
     * is wrapped in quotes when it contains a comma, quote or line break.
     */
    static String cell(Object value) {
        if (value == null) return "";
        String text = value.toString();
        if (!text.isEmpty() && "=+-@\t\r".indexOf(text.charAt(0)) >= 0) {
            text = "'" + text;
        }
        if (text.contains(",") || text.contains("\"") || text.contains("\n") || text.contains("\r")) {
            text = "\"" + text.replace("\"", "\"\"") + "\"";
        }
        return text;
    }
}

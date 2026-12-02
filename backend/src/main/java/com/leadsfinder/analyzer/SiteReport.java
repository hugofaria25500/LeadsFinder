package com.leadsfinder.analyzer;

import com.leadsfinder.lead.SiteQuality;
import java.util.List;

/** Result of analyzing one website: a 0-100 score, a verdict and the human-readable reasons behind it. */
public record SiteReport(int score, SiteQuality quality, List<String> reasons) {
}

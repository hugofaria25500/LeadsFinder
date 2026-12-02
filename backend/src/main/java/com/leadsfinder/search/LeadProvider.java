package com.leadsfinder.search;

import java.util.List;

/**
 * A source of businesses (OpenStreetMap now, Google Places later).
 * Adding a new source = writing one class that implements this interface.
 */
public interface LeadProvider {

    /** Short id used by the API, e.g. "osm". */
    String id();

    List<FoundBusiness> search(SearchCriteria criteria);
}

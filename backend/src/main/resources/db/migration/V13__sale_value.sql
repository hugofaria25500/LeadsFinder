-- How much a won lead was sold for, in cents (NULL = not reported yet). Integer cents avoid floating point rounding.
ALTER TABLE companies ADD COLUMN sale_cents INTEGER;

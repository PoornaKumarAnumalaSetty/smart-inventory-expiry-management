package com.smartinventory.backend.service;

import com.opencsv.bean.StatefulBeanToCsv;
import com.opencsv.bean.StatefulBeanToCsvBuilder;
import com.smartinventory.backend.entity.Item;
import com.smartinventory.backend.entity.User;
import com.smartinventory.backend.repository.ItemRepository;
import com.smartinventory.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.Writer;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ItemService {

    private final ItemRepository itemRepository;
    private final UserRepository userRepository;

    public List<Item> getAllItems(String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElseThrow();
        return itemRepository.findByUserId(user.getId());
    }

    public Item createItem(Item item, String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElseThrow();
        item.setUser(user);
        return itemRepository.save(item);
    }

    public Item updateItem(Long id, Item itemDetails, String userEmail) {
        Item item = itemRepository.findById(id).orElseThrow();
        if (!item.getUser().getEmail().equals(userEmail)) {
            throw new RuntimeException("Unauthorized");
        }
        item.setName(itemDetails.getName());
        item.setCategory(itemDetails.getCategory());
        item.setQuantity(itemDetails.getQuantity());
        item.setUnit(itemDetails.getUnit());
        item.setPurchaseDate(itemDetails.getPurchaseDate());
        item.setExpiryDate(itemDetails.getExpiryDate());
        item.setLocation(itemDetails.getLocation());
        item.setNotes(itemDetails.getNotes());
        item.setBarcode(itemDetails.getBarcode());
        item.setImageUrl(itemDetails.getImageUrl());
        item.setUnitPrice(itemDetails.getUnitPrice());
        item.setThumbnailUrl(itemDetails.getThumbnailUrl());
        item.setConsumptionRate(itemDetails.getConsumptionRate());
        return itemRepository.save(item);
    }

    public void deleteItem(Long id, String userEmail) {
        Item item = itemRepository.findById(id).orElseThrow();
        if (!item.getUser().getEmail().equals(userEmail)) {
            throw new RuntimeException("Unauthorized");
        }
        itemRepository.delete(item);
    }

    public Item getItemById(Long id, String userEmail) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Item not found"));
        if (!item.getUser().getEmail().equals(userEmail)) {
            throw new RuntimeException("Unauthorized");
        }
        return item;
    }

    public Item updateItemImages(Long id, String imageUrl, String thumbnailUrl, String userEmail) {
        Item item = getItemById(id, userEmail);
        if (imageUrl != null) {
            item.setImageUrl(imageUrl);
        }
        if (thumbnailUrl != null) {
            item.setThumbnailUrl(thumbnailUrl);
        }
        return itemRepository.save(item);
    }

    public void importItems(MultipartFile file, String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElseThrow();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream()))) {
            String headerLine = null;
            while ((headerLine = reader.readLine()) != null) {
                if (headerLine.trim().isEmpty()) {
                    continue;
                }
                break;
            }

            if (headerLine == null) {
                return;
            }

            String[] headers = parseCsvLine(headerLine);
            java.util.Map<String, Integer> idx = new java.util.HashMap<>();
            for (int i = 0; i < headers.length; i++) {
                String key = headers[i] == null ? "" : headers[i].trim().toLowerCase();
                if (!key.isEmpty()) {
                    idx.put(key, i);
                }
            }

            String line;
            while ((line = reader.readLine()) != null) {
                if (line.trim().isEmpty()) {
                    continue;
                }

                String[] values = parseCsvLine(line);

                Item item = new Item();
                item.setUser(user);

                // Prefer header-based mapping; fallback to positional indices if headers
                // missing
                item.setName(getValueOrIndex(values, idx, "name", 0));
                item.setCategory(getValueOrIndex(values, idx, "category", 1));
                item.setQuantity(parseDouble(getValueOrIndex(values, idx, "quantity", 2)));
                item.setUnit(getValueOrIndex(values, idx, "unit", 3));
                item.setPurchaseDate(parseDate(getValueOrIndex(values, idx, "purchaseDate", 5))); // fallback index
                                                                                                  // based on declared
                                                                                                  // order
                item.setExpiryDate(parseDate(getValueOrIndex(values, idx, "expiryDate", 6)));
                item.setLocation(getValueOrIndex(values, idx, "location", 7));
                item.setNotes(getValueOrIndex(values, idx, "notes", 8));
                item.setBarcode(getValueOrIndex(values, idx, "barcode", 9));
                item.setImageUrl(getValueOrIndex(values, idx, "imageUrl", 10));

                String unitPriceStr = getValue(values, idx, "unitprice");
                if (unitPriceStr == null || unitPriceStr.isEmpty()) {
                    unitPriceStr = getValue(values, idx, "unit_price");
                }
                if (unitPriceStr == null || unitPriceStr.isEmpty()) {
                    unitPriceStr = getValue(values, idx, "unit price");
                }
                if (unitPriceStr == null || unitPriceStr.isEmpty()) {
                    unitPriceStr = getValue(values, idx, "price");
                }
                if (unitPriceStr == null || unitPriceStr.isEmpty()) {
                    unitPriceStr = getValueByIndex(values, 4); // fallback: 5th column
                }
                if (unitPriceStr != null && !unitPriceStr.trim().isEmpty()) {
                    item.setUnitPrice(parseDouble(unitPriceStr));
                }

                itemRepository.save(item);
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse CSV file: " + e.getMessage(), e);
        }
    }

    private String[] parseCsvLine(String line) {
        java.util.List<String> fields = new java.util.ArrayList<>();
        StringBuilder currentField = new StringBuilder();
        boolean inQuotes = false;

        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);
            if (c == '"') {
                inQuotes = !inQuotes;
            } else if (c == ',' && !inQuotes) {
                fields.add(currentField.toString());
                currentField.setLength(0);
            } else {
                currentField.append(c);
            }
        }

        fields.add(currentField.toString());

        for (int i = 0; i < fields.size(); i++) {
            if (fields.get(i) == null) {
                fields.set(i, "");
            }
        }

        return fields.toArray(new String[0]);
    }

    private Double parseDouble(String value) {
        if (value == null || value.trim().isEmpty()) {
            return 0.0;
        }
        try {
            String v = value.trim();
            v = v.replaceAll("[^0-9,.-]", "");
            if (v.isEmpty() || v.equals("-") || v.equals(".")) {
                return 0.0;
            }
            if (v.contains(".") && v.contains(",")) {
                v = v.replace(",", "");
            } else if (!v.contains(".") && v.contains(",")) {
                v = v.replace(',', '.');
            }
            return Double.parseDouble(v);
        } catch (NumberFormatException e) {
            return 0.0;
        }
    }

    private LocalDate parseDate(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        try {
            return LocalDate.parse(value.trim());
        } catch (Exception e) {
            return null;
        }
    }

    private String getValue(String[] values, java.util.Map<String, Integer> idx, String key) {
        Integer i = idx.get(key.toLowerCase());
        if (i == null) {
            return "";
        }
        if (i >= 0 && i < values.length) {
            return values[i] == null ? "" : values[i].trim();
        }
        return "";
    }

    private String getValueByIndex(String[] values, int index) {
        if (index >= 0 && index < values.length) {
            String v = values[index];
            return v == null ? "" : v.trim();
        }
        return "";
    }

    private String getValueOrIndex(String[] values, java.util.Map<String, Integer> idx, String key, int indexFallback) {
        String v = getValue(values, idx, key);
        if (v != null && !v.isEmpty()) {
            return v;
        }
        return getValueByIndex(values, indexFallback);
    }

    public void exportItems(Writer writer, String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElseThrow();
        List<Item> items = itemRepository.findByUserId(user.getId());
        try {
            StatefulBeanToCsv<Item> beanToCsv = new StatefulBeanToCsvBuilder<Item>(writer).build();
            beanToCsv.write(items);
        } catch (Exception e) {
            throw new RuntimeException("Failed to export items: " + e.getMessage());
        }
    }
}

package com.smartinventory.backend.config;

import com.smartinventory.backend.entity.Item;
import com.smartinventory.backend.entity.User;
import com.smartinventory.backend.repository.ItemRepository;
import com.smartinventory.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ItemRepository itemRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() == 0) {
            User admin = User.builder()
                    .name("Demo Admin")
                    .email("admin@example.com")
                    .passwordHash(passwordEncoder.encode("password"))
                    .role(User.Role.ADMIN)
                    .build();
            userRepository.save(admin);

            User user = User.builder()
                    .name("Demo User")
                    .email("user@example.com")
                    .passwordHash(passwordEncoder.encode("password"))
                    .role(User.Role.USER)
                    .build();
            userRepository.save(user);

            createSampleItems(user);
        }
    }

    private void createSampleItems(User user) {
        List<Item> items = new ArrayList<>();
        String[] categories = { "Dairy", "Vegetables", "Fruits", "Meat", "Grains", "Snacks" };
        String[] units = { "kg", "liters", "pcs", "packs" };
        Random random = new Random();

        for (int i = 1; i <= 50; i++) {
            LocalDate purchaseDate = LocalDate.now().minusDays(random.nextInt(30));
            // Expiry date varied: some expired, some expiring soon, some later
            LocalDate expiryDate = LocalDate.now().plusDays(random.nextInt(60) - 10);

            items.add(Item.builder()
                    .user(user)
                    .name("Item " + i)
                    .category(categories[random.nextInt(categories.length)])
                    .quantity(random.nextDouble() * 10)
                    .unit(units[random.nextInt(units.length)])
                    .purchaseDate(purchaseDate)
                    .expiryDate(expiryDate)
                    .location("Shelf " + random.nextInt(5))
                    .notes("Sample note " + i)
                    .build());
        }
        itemRepository.saveAll(items);
    }
}

package com.smartinventory.backend.service;

import com.smartinventory.backend.entity.Item;
import com.smartinventory.backend.entity.User;
import com.smartinventory.backend.repository.ItemRepository;
import com.smartinventory.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ItemServiceTest {

    @Mock
    private ItemRepository itemRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ItemService itemService;

    private User user;
    private Item item;

    @BeforeEach
    void setUp() {
        user = User.builder().id(1L).email("test@example.com").build();
        item = Item.builder().id(1L).name("Milk").user(user).build();
    }

    @Test
    void createItem_ShouldReturnSavedItem() {
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(user));
        when(itemRepository.save(any(Item.class))).thenReturn(item);

        Item created = itemService.createItem(new Item(), "test@example.com");

        assertNotNull(created);
        assertEquals("Milk", created.getName());
        verify(itemRepository).save(any(Item.class));
    }

    @Test
    void getAllItems_ShouldReturnList() {
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(user));
        when(itemRepository.findByUserId(1L)).thenReturn(List.of(item));

        List<Item> items = itemService.getAllItems("test@example.com");

        assertFalse(items.isEmpty());
        assertEquals(1, items.size());
    }
}

package com.erp.dto;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

class EmployeeDtoTest {
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void passwordIsAcceptedFromRequestsButNeverSerialized() throws Exception {
        EmployeeDto request = objectMapper.readValue(
                "{\"name\":\"Employee\",\"password\":\"secret\"}",
                EmployeeDto.class);

        assertEquals("secret", request.getPassword());

        String response = objectMapper.writeValueAsString(request);
        assertFalse(response.contains("password"));
        assertFalse(response.contains("secret"));
    }
}

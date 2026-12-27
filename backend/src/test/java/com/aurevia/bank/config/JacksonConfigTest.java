package com.aurevia.bank.config;

import org.junit.jupiter.api.Test;
import org.springframework.http.converter.json.Jackson2ObjectMapperBuilder;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;

class JacksonConfigTest {
    @Test
    void serializesMoneyAsExactDecimalStringsAndReadsDecimalStrings() throws Exception {
        var builder = Jackson2ObjectMapperBuilder.json();
        new JacksonConfig().serializeMoneyAsDecimalStrings().customize(builder);
        var mapper = builder.build();

        assertEquals("\"12345678901234567.89\"",
                mapper.writeValueAsString(new BigDecimal("12345678901234567.89")));
        assertEquals(new BigDecimal("12345678901234567.89"),
                mapper.readValue("\"12345678901234567.89\"", BigDecimal.class));
    }
}

package com.example.commerce.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.security.authentication.BadCredentialsException;

import com.example.commerce.config.KindNestUserDetails;
import com.example.commerce.enums.LoginRole;

@ExtendWith(MockitoExtension.class)
class JwtStompChannelInterceptorTest {

    @Mock
    private JwtService jwtService;

    @Mock
    private KindNestUserDetailsService userDetailsService;

    @InjectMocks
    private JwtStompChannelInterceptor interceptor;

    @Test
    void authenticatesStompConnectAsTheTokenUserId() {
        String userId = UUID.randomUUID().toString();
        String username = "DONOR:donor@example.com";
        KindNestUserDetails userDetails = new KindNestUserDetails(
                userId,
                "donor@example.com",
                "password-hash",
                LoginRole.DONOR
        );
        when(jwtService.extractUsername("token")).thenReturn(username);
        when(userDetailsService.loadUserByUsername(username)).thenReturn(userDetails);
        when(jwtService.isTokenValid("token", userDetails)).thenReturn(true);
        when(jwtService.extractUserId("token")).thenReturn(userId);

        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.CONNECT);
        accessor.setNativeHeader("Authorization", "Bearer token");
        Message<byte[]> message = MessageBuilder.createMessage(
                new byte[0],
                accessor.getMessageHeaders()
        );

        Message<?> authenticated = interceptor.preSend(
                message,
                mock(MessageChannel.class)
        );

        assertEquals(
                userId,
                StompHeaderAccessor.wrap(authenticated).getUser().getName()
        );
    }

    @Test
    void rejectsStompConnectWithoutBearerToken() {
        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.CONNECT);
        Message<byte[]> message = MessageBuilder.createMessage(
                new byte[0],
                accessor.getMessageHeaders()
        );

        assertThrows(
                BadCredentialsException.class,
                () -> interceptor.preSend(message, mock(MessageChannel.class))
        );
    }
}

import { useEffect, useCallback, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

/**
 * Custom hook for WebSocket notifications
 * Connects to backend WebSocket and subscribes to user-specific notifications
 */
export default function useNotificationsSocket(userId, onMessage) {
    const clientRef = useRef(null);
    const reconnectTimeoutRef = useRef(null);

    const connect = useCallback(() => {
        if (!userId) {
            console.log('No userId provided, skipping WebSocket connection');
            return;
        }

        // Create WebSocket connection
        const socket = new SockJS('http://localhost:8080/ws');

        const client = new Client({
            webSocketFactory: () => socket,
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,

            onConnect: () => {
                console.log('WebSocket connected');

                // Subscribe to user-specific notification queue
                client.subscribe(`/queue/notifications-user-${userId}`, (message) => {
                    try {
                        const notification = JSON.parse(message.body);
                        console.log('Received notification:', notification);

                        if (onMessage) {
                            onMessage(notification);
                        }
                    } catch (error) {
                        console.error('Error parsing notification:', error);
                    }
                });

                // Subscribe to broadcast notifications
                client.subscribe('/topic/notifications', (message) => {
                    try {
                        const notification = JSON.parse(message.body);
                        console.log('Received broadcast notification:', notification);

                        if (onMessage) {
                            onMessage(notification);
                        }
                    } catch (error) {
                        console.error('Error parsing broadcast notification:', error);
                    }
                });
            },

            onStompError: (frame) => {
                console.error('STOMP error:', frame);
            },

            onWebSocketError: (error) => {
                console.error('WebSocket error:', error);
            },

            onDisconnect: () => {
                console.log('WebSocket disconnected');

                // Attempt to reconnect after delay
                reconnectTimeoutRef.current = setTimeout(() => {
                    console.log('Attempting to reconnect...');
                    connect();
                }, 5000);
            }
        });

        client.activate();
        clientRef.current = client;
    }, [userId, onMessage]);

    useEffect(() => {
        connect();

        // Cleanup on unmount
        return () => {
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }

            if (clientRef.current) {
                clientRef.current.deactivate();
            }
        };
    }, [connect]);

    // Return methods to send messages if needed
    const sendMessage = useCallback((destination, body) => {
        if (clientRef.current && clientRef.current.connected) {
            clientRef.current.publish({
                destination,
                body: JSON.stringify(body)
            });
        } else {
            console.warn('WebSocket not connected, cannot send message');
        }
    }, []);

    return {
        isConnected: clientRef.current?.connected || false,
        sendMessage
    };
}

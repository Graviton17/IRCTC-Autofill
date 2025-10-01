/**
 * Cryptographic utilities for secure data storage
 * Implements encryption/decryption for sensitive user data
 */

import type { Passenger, Profile } from "../types"

interface EncryptedData {
  data: string
  iv: string
  salt: string
  version: number
}

interface CryptoConfig {
  algorithm: string
  keyLength: number
  ivLength: number
  saltLength: number
  iterations: number
}

const CRYPTO_CONFIG: CryptoConfig = {
  algorithm: "AES-GCM",
  keyLength: 256,
  ivLength: 12,
  saltLength: 16,
  iterations: 100000
}

export class SecureStorage {
  private static instance: SecureStorage
  private crypto: SubtleCrypto
  private textEncoder: TextEncoder
  private textDecoder: TextDecoder

  private constructor() {
    this.crypto = globalThis.crypto.subtle
    this.textEncoder = new TextEncoder()
    this.textDecoder = new TextDecoder()
  }

  static getInstance(): SecureStorage {
    if (!SecureStorage.instance) {
      SecureStorage.instance = new SecureStorage()
    }
    return SecureStorage.instance
  }

  /**
   * Generate a cryptographic key from password
   */
  private async deriveKey(
    password: string,
    salt: Uint8Array
  ): Promise<CryptoKey> {
    const keyMaterial = await this.crypto.importKey(
      "raw",
      this.textEncoder.encode(password),
      "PBKDF2",
      false,
      ["deriveKey"]
    )

    return this.crypto.deriveKey(
      {
        name: "PBKDF2",
        salt,
        iterations: CRYPTO_CONFIG.iterations,
        hash: "SHA-256"
      },
      keyMaterial,
      {
        name: CRYPTO_CONFIG.algorithm,
        length: CRYPTO_CONFIG.keyLength
      },
      false,
      ["encrypt", "decrypt"]
    )
  }

  /**
   * Generate secure random bytes
   */
  private generateRandomBytes(length: number): Uint8Array {
    return globalThis.crypto.getRandomValues(new Uint8Array(length))
  }

  /**
   * Convert Uint8Array to base64 string
   */
  private arrayBufferToBase64(buffer: ArrayBuffer | Uint8Array): string {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer)
    let binary = ""
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i])
    }
    return btoa(binary)
  }

  /**
   * Convert base64 string to Uint8Array
   */
  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }
    return bytes.buffer
  }

  /**
   * Encrypt sensitive data
   */
  async encrypt(data: any, password: string): Promise<EncryptedData> {
    try {
      const plaintext = JSON.stringify(data)
      const salt = this.generateRandomBytes(CRYPTO_CONFIG.saltLength)
      const iv = this.generateRandomBytes(CRYPTO_CONFIG.ivLength)

      const key = await this.deriveKey(password, salt)

      const encrypted = await this.crypto.encrypt(
        {
          name: CRYPTO_CONFIG.algorithm,
          iv
        },
        key,
        this.textEncoder.encode(plaintext)
      )

      return {
        data: this.arrayBufferToBase64(encrypted),
        iv: this.arrayBufferToBase64(iv),
        salt: this.arrayBufferToBase64(salt),
        version: 1
      }
    } catch (error) {
      console.error("Encryption failed:", error)
      throw new Error("Failed to encrypt data")
    }
  }

  /**
   * Decrypt sensitive data
   */
  async decrypt<T>(encryptedData: EncryptedData, password: string): Promise<T> {
    try {
      const salt = new Uint8Array(this.base64ToArrayBuffer(encryptedData.salt))
      const iv = new Uint8Array(this.base64ToArrayBuffer(encryptedData.iv))
      const data = this.base64ToArrayBuffer(encryptedData.data)

      const key = await this.deriveKey(password, salt)

      const decrypted = await this.crypto.decrypt(
        {
          name: CRYPTO_CONFIG.algorithm,
          iv
        },
        key,
        data
      )

      const plaintext = this.textDecoder.decode(decrypted)
      return JSON.parse(plaintext)
    } catch (error) {
      console.error("Decryption failed:", error)
      throw new Error("Failed to decrypt data")
    }
  }

  /**
   * Check if data should be encrypted based on sensitivity
   */
  shouldEncrypt(data: any): boolean {
    if (!data) return false

    // Check for sensitive passenger information
    if (Array.isArray(data)) {
      return data.some((item) => this.containsSensitiveData(item))
    }

    return this.containsSensitiveData(data)
  }

  /**
   * Determine if object contains sensitive data
   */
  private containsSensitiveData(obj: any): boolean {
    if (!obj || typeof obj !== "object") return false

    // Check for sensitive fields in passenger data
    const sensitiveFields = [
      "phoneNumber",
      "email",
      "idNumber",
      "aadhaarNumber",
      "panNumber",
      "passportNumber"
    ]

    const checkObject = (item: any): boolean => {
      if (!item || typeof item !== "object") return false

      for (const field of sensitiveFields) {
        if (item[field] && String(item[field]).trim()) {
          return true
        }
      }

      // Recursively check nested objects
      for (const key in item) {
        if (typeof item[key] === "object" && checkObject(item[key])) {
          return true
        }
      }

      return false
    }

    return checkObject(obj)
  }

  /**
   * Sanitize profile data for export (remove/mask sensitive data)
   */
  sanitizeForExport(profile: Profile): Profile {
    const sanitizedProfile = { ...profile }

    sanitizedProfile.passengers = profile.passengers.map(
      (passenger: Passenger) => ({
        ...passenger,
        // Mask sensitive information
        name: this.maskName(passenger.name),
        phoneNumber: passenger.phoneNumber
          ? this.maskPhone(passenger.phoneNumber)
          : undefined,
        email: passenger.email ? this.maskEmail(passenger.email) : undefined,
        idNumber: passenger.idNumber
          ? this.maskId(passenger.idNumber)
          : undefined
      })
    )

    return sanitizedProfile
  }

  /**
   * Mask name for privacy
   */
  private maskName(name: string): string {
    const parts = name.trim().split(" ")
    return parts
      .map((part) => part.charAt(0) + "*".repeat(Math.max(0, part.length - 1)))
      .join(" ")
  }

  /**
   * Mask phone number
   */
  private maskPhone(phone: string): string {
    const cleaned = phone.replace(/\D/g, "")
    if (cleaned.length >= 10) {
      return (
        cleaned.substring(0, 2) +
        "*".repeat(cleaned.length - 4) +
        cleaned.slice(-2)
      )
    }
    return "*".repeat(phone.length)
  }

  /**
   * Mask email address
   */
  private maskEmail(email: string): string {
    const [username, domain] = email.split("@")
    if (!domain) return "*".repeat(email.length)

    const maskedUsername =
      username.charAt(0) + "*".repeat(Math.max(0, username.length - 1))
    return `${maskedUsername}@${domain}`
  }

  /**
   * Mask ID number
   */
  private maskId(id: string): string {
    if (id.length <= 4) return "*".repeat(id.length)
    return id.substring(0, 2) + "*".repeat(id.length - 4) + id.slice(-2)
  }

  /**
   * Generate secure password hash for data integrity
   */
  async generateHash(data: string): Promise<string> {
    const encoder = new TextEncoder()
    const dataBuffer = encoder.encode(data)
    const hashBuffer = await this.crypto.digest("SHA-256", dataBuffer)
    return this.arrayBufferToBase64(hashBuffer)
  }

  /**
   * Verify data integrity
   */
  async verifyHash(data: string, hash: string): Promise<boolean> {
    try {
      const computedHash = await this.generateHash(data)
      return computedHash === hash
    } catch (error) {
      console.error("Hash verification failed:", error)
      return false
    }
  }
}

// Export singleton instance
export const secureStorage = SecureStorage.getInstance()

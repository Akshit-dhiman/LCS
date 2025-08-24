import { createProfile, getProfile, updateProfile, getProfileByUsername } from "./profiles"

import { createRoom, getRoom, getRoomWithMembers, getUserRooms, getPublicRooms, updateRoom, deleteRoom } from "./rooms"

import {
  addUserToRoom,
  removeUserFromRoom,
  updateUserRole,
  getUserRole,
  getRoomMembers,
  isUserInRoom,
} from "./user-rooms"

import {
  createDocument,
  getDocument,
  getDocumentWithRoom,
  getRoomDocuments,
  updateDocument,
  deleteDocument,
  getDocumentByFilename,
} from "./documents"

// Re-export all functions
export {
  // Profile functions
  createProfile,
  getProfile,
  updateProfile,
  getProfileByUsername,
  // Room functions
  createRoom,
  getRoom,
  getRoomWithMembers,
  getUserRooms,
  getPublicRooms,
  updateRoom,
  deleteRoom,
  // User-room functions
  addUserToRoom,
  removeUserFromRoom,
  updateUserRole,
  getUserRole,
  getRoomMembers,
  isUserInRoom,
  // Document functions
  createDocument,
  getDocument,
  getDocumentWithRoom,
  getRoomDocuments,
  updateDocument,
  deleteDocument,
  getDocumentByFilename,
}

// Re-export types
export type {
  Profile,
  Room,
  UserRoom,
  Document,
  RoomWithMembers,
  DocumentWithRoom,
  UserRole,
} from "../types/database"

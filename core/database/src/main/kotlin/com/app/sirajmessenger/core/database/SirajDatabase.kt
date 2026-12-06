package com.app.sirajmessenger.core.database

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(
    entities = [
        ConversationEntity::class,
        MessageEntity::class,
        OutboxMessageEntity::class,
        CommunityPostEntity::class,
        BlockedHandleEntity::class,
        SafetyReportEntity::class,
    ],
    version = 1,
    exportSchema = false,
)
abstract class SirajDatabase : RoomDatabase() {
    abstract fun conversationDao(): SirajConversationDao
    abstract fun messageDao(): SirajMessageDao
    abstract fun outboxDao(): SirajOutboxDao
    abstract fun communityDao(): SirajCommunityDao
    abstract fun safetyDao(): SirajSafetyDao

    companion object {
        @Volatile
        private var instance: SirajDatabase? = null

        fun getInstance(context: Context): SirajDatabase {
            return instance ?: synchronized(this) {
                instance ?: Room.databaseBuilder(
                    context.applicationContext,
                    SirajDatabase::class.java,
                    "siraj_v5.db",
                ).build().also { instance = it }
            }
        }
    }
}

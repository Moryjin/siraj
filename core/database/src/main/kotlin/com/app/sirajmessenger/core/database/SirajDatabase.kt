package com.app.sirajmessenger.core.database

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase

@Database(
    entities = [
        ConversationEntity::class,
        MessageEntity::class,
        OutboxMessageEntity::class,
        CommunityPostEntity::class,
        BlockedHandleEntity::class,
        SafetyReportEntity::class,
    ],
    version = 2,
    exportSchema = false,
)
abstract class SirajDatabase : RoomDatabase() {
    abstract fun conversationDao(): SirajConversationDao
    abstract fun messageDao(): SirajMessageDao
    abstract fun outboxDao(): SirajOutboxDao
    abstract fun communityDao(): SirajCommunityDao
    abstract fun safetyDao(): SirajSafetyDao

    companion object {
        val MIGRATION_1_2 = object : Migration(1, 2) {
            override fun migrate(db: SupportSQLiteDatabase) {
                db.execSQL("ALTER TABLE messages ADD COLUMN attachmentJson TEXT")
            }
        }

        @Volatile
        private var instance: SirajDatabase? = null

        fun getInstance(context: Context): SirajDatabase {
            return instance ?: synchronized(this) {
                instance ?: Room.databaseBuilder(
                    context.applicationContext,
                    SirajDatabase::class.java,
                    "siraj_v5.db",
                ).addMigrations(MIGRATION_1_2).build().also { instance = it }
            }
        }
    }
}

import bcrypt from 'bcrypt'
import { UserModel } from '../../modules/users/user.model'
import { env } from '../config/env'
import { logger } from '../tools/logger'

const BCRYPT_SALT_ROUNDS = 10

/**
 * Initializes a default Super Admin account if no administrator is present in the database.
 * This runs automatically during application startup.
 */
export const seedAdmin = async (): Promise<void> => {
	try {
		const existingAdmin = await UserModel.findOne({ role: 'ADMIN' }).exec()

		if (existingAdmin) {
			logger.info(
				'Super Admin account already exists. Seeding skipped.',
				'AdminSeeder',
				{
					adminId: existingAdmin._id,
					phone: existingAdmin.phone,
				},
			)
			return
		}

		logger.warn(
			'No Super Admin found in database. Initializing default Super Admin...',
			'AdminSeeder',
		)

		const passwordHash = await bcrypt.hash(
			env.ADMIN_DEFAULT_PASSWORD,
			BCRYPT_SALT_ROUNDS,
		)

		const admin = await UserModel.create({
			phone: env.ADMIN_DEFAULT_PHONE,
			passwordHash,
			name: env.ADMIN_DEFAULT_NAME,
			email: env.ADMIN_DEFAULT_EMAIL,
			role: 'ADMIN',
			status: 'ACTIVE',
			twoFactorEnabled: false,
		})

		logger.info(
			'Default Super Admin initialized successfully',
			'AdminSeeder',
			{
				adminId: admin._id,
				phone: admin.phone,
				email: admin.email,
				role: admin.role,
			},
		)
	} catch (error) {
		logger.error('Failed to seed default Super Admin', 'AdminSeeder', {
			error: error instanceof Error ? error.message : String(error),
		})
	}
}

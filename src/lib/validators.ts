export const DonationValidators = {
    validateDonationStatus(status: string): boolean {
        const validStatuses = ['pending', 'approved', 'in_progress', 'completed', 'rejected']
        return validStatuses.includes(status)
    },

    validatePaymentStatus(status: string): boolean {
        const validStatuses = ['unpaid', 'paid', 'failed']
        return validStatuses.includes(status)
    },

    validateRating(rating: string): boolean {
        const validRatings = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE']
        return validRatings.includes(rating)
    },

    validateAmount(amount: any): boolean {
        const num = parseFloat(amount)
        return !isNaN(num) && num > 0
    },

    validateEmail(email: string): boolean {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        return emailRegex.test(email)
    },

    validateBigIntId(id: string): boolean {
        try {
        BigInt(id)
        return true
        } catch {
        return false
        }
    }
}
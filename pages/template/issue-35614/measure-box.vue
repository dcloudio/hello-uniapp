<template>
	<view class="measure-box">
		<view id="target" class="target">
			<text class="target-text">待测量节点</text>
		</view>
	</view>
</template>

<script setup>
	import { getCurrentInstance, nextTick, onMounted } from 'vue'

	// createSelectorQuery 的 exec 在部分平台可能不回调，用超时兜底，保证组件内部测量总能给出明确结果
	const MEASURE_TIMEOUT = 1500

	const instance = getCurrentInstance()
	const emit = defineEmits(['measure-result'])

	function measure() {
		return new Promise((resolve, reject) => {
			let done = false
			const timer = setTimeout(() => {
				if (done) {
					return
				}
				done = true
				reject(new Error('回调未触发（' + MEASURE_TIMEOUT + 'ms 超时）'))
			}, MEASURE_TIMEOUT)
			uni.createSelectorQuery()
				.in(instance.proxy)
				.select('#target')
				.boundingClientRect((rect) => {
					if (done) {
						return
					}
					done = true
					clearTimeout(timer)
					if (rect) {
						resolve(rect)
					} else {
						reject(new Error('boundingClientRect 回调未返回节点尺寸'))
					}
				})
				.exec()
		})
	}

	async function runMeasure(source) {
		try {
			const rect = await measure()
			console.log('[MeasureBox][' + source + '] 测量成功:', JSON.stringify(rect))
			emit('measure-result', {
				success: true,
				source,
				rect
			})
		} catch (e) {
			console.error('[MeasureBox][' + source + '] 测量失败:', e && e.message ? e.message : String(e))
			emit('measure-result', {
				success: false,
				source,
				message: e && e.message ? e.message : String(e)
			})
		}
	}

	onMounted(() => {
		nextTick(() => {
			runMeasure('onMounted')
		})
	})

	defineExpose({
		measure,
		runMeasure
	})
</script>

<style>
	.measure-box {
		padding: 20rpx;
	}

	.target {
		width: 300rpx;
		height: 120rpx;
		background-color: #e8f3ff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.target-text {
		font-size: 28rpx;
		color: #2b6cb0;
	}
</style>

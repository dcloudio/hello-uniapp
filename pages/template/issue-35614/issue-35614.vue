<template>
	<view class="content">
		<view id="page-target" class="page-target">
			<text class="page-target-text">页面级节点（对照组）</text>
		</view>

		<measure-box ref="measureBox" @measure-result="onMeasureResult" />

		<button type="primary" class="btn" id="btn-page-measure" @click="handlePageMeasure">页面级查询（对照组）</button>
		<button type="primary" class="btn" id="btn-component-measure" @click="handleComponentMeasure">组件内查询（复现）</button>

		<view class="log-area">
			<text class="log-title">测量结果：</text>
			<text v-for="(item, index) in logs" :key="index" class="log-item">{{ item }}</text>
		</view>
	</view>
</template>

<script setup>
	import { ref } from 'vue'
	import MeasureBox from './measure-box.vue'

	// createSelectorQuery 的 exec 在部分平台可能不回调，用超时兜底，保证页面能给出明确结果
	const MEASURE_TIMEOUT = 1500

	const measureBox = ref(null)
	const logs = ref([])

	const pageMeasure = ref('pending')
	const componentMeasure = ref('pending')
	const pageWidth = ref(0)
	const pageHeight = ref(0)
	const componentWidth = ref(0)
	const componentHeight = ref(0)

	function addLog(message) {
		logs.value.push(message)
		console.log('[Page]', message)
	}

	function onMeasureResult(event) {
		if (event.success) {
			componentMeasure.value = 'success'
			componentWidth.value = event.rect.width
			componentHeight.value = event.rect.height
			addLog('组件内测量成功（' + event.source + '）: width=' + event.rect.width + ', height=' + event.rect.height + ', top=' + event.rect.top + ', left=' + event.rect.left)
		} else {
			componentMeasure.value = 'fail'
			addLog('组件内测量失败（' + event.source + '）: ' + event.message)
		}
	}

	function handlePageMeasure() {
		pageMeasure.value = 'pending'
		let done = false
		const timer = setTimeout(() => {
			if (done) {
				return
			}
			done = true
			pageMeasure.value = 'fail'
			addLog('页面级测量失败: 回调未触发（' + MEASURE_TIMEOUT + 'ms 超时）')
		}, MEASURE_TIMEOUT)
		uni.createSelectorQuery()
			.select('#page-target')
			.boundingClientRect((rect) => {
				if (done) {
					return
				}
				done = true
				clearTimeout(timer)
				if (rect) {
					pageMeasure.value = 'success'
					pageWidth.value = rect.width
					pageHeight.value = rect.height
					addLog('页面级测量成功: width=' + rect.width + ', height=' + rect.height + ', top=' + rect.top + ', left=' + rect.left)
				} else {
					pageMeasure.value = 'fail'
					addLog('页面级测量失败: 回调未返回节点尺寸')
				}
			})
			.exec()
	}

	function handleComponentMeasure() {
		componentMeasure.value = 'pending'
		measureBox.value.runMeasure('click')
	}

	// 自动化测试专用：返回测量结果状态
	function jest_getState() {
		return JSON.stringify({
			pageMeasure: pageMeasure.value,
			componentMeasure: componentMeasure.value,
			pageWidth: pageWidth.value,
			pageHeight: pageHeight.value,
			componentWidth: componentWidth.value,
			componentHeight: componentHeight.value
		})
	}

	defineExpose({
		jest_getState
	})
</script>

<style>
	.content {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 40rpx;
	}

	.page-target {
		width: 300rpx;
		height: 120rpx;
		background-color: #e6ffed;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 20rpx;
	}

	.page-target-text {
		font-size: 28rpx;
		color: #276749;
	}

	.btn {
		width: 100%;
		margin-top: 20rpx;
	}

	.log-area {
		width: 100%;
		margin-top: 30rpx;
		padding: 20rpx;
		background-color: #f7f7f7;
		border-radius: 12rpx;
		display: flex;
		flex-direction: column;
	}

	.log-title {
		font-size: 28rpx;
		font-weight: bold;
		margin-bottom: 10rpx;
	}

	.log-item {
		font-size: 24rpx;
		color: #666666;
		margin-top: 8rpx;
		word-break: break-all;
	}
</style>
